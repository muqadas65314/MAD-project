import * as SecureStore from "expo-secure-store";

import { randomHex, sha256Hex } from "../utils/sha256";
import { deleteFileIfExists, readJson, writeJson } from "./storage";
import { deleteFavouritesFor } from "./favorites";

export type UserProfile = {
  id: string;
  name: string;
  phone: string;
  email: string;
  avatarUri: string | null;
  createdAt: string;
  passwordSalt: string;
};

const USERS_FILE = "gulbergfoodiz-users.json";
const CURRENT_USER_KEY = "gulbergfoodiz_current_user";

const normalizeEmail = (email: string) => email.trim().toLowerCase();

const readUsers = () => readJson<UserProfile[]>(USERS_FILE, []);
const writeUsers = (users: UserProfile[]) => writeJson(USERS_FILE, users);

const createSalt = async () => randomHex(16);

const hashPassword = async (password: string, salt: string) =>
  sha256Hex(salt + password);

async function getPasswordKey(email: string) {
  const emailHash = sha256Hex(normalizeEmail(email));
  return `gf_password_${emailHash}`;
}

async function verifyPassword(user: UserProfile, password: string) {
  const saved = await SecureStore.getItemAsync(await getPasswordKey(user.email));
  if (!saved) {
    throw new Error("Password information not found. Please register again.");
  }
  return saved === (await hashPassword(password, user.passwordSalt));
}

// ---------- SIGN UP ----------
export async function registerUser(data: {
  name: string;
  phone: string;
  email: string;
  password: string;
}) {
  const users = await readUsers();

  const name = data.name.trim();
  const phone = data.phone.trim();
  const email = normalizeEmail(data.email);

  if (!name || !phone || !email || !data.password) {
    throw new Error("Please fill all fields.");
  }
  if (users.some((u) => u.email === email)) {
    throw new Error("This email is already registered. Please sign in.");
  }

  const salt = await createSalt();
  const passwordKey = await getPasswordKey(email);

  const newUser: UserProfile = {
    id: Date.now().toString(),
    name,
    phone,
    email,
    avatarUri: null,
    createdAt: new Date().toISOString(),
    passwordSalt: salt,
  };

  await SecureStore.setItemAsync(
    passwordKey,
    await hashPassword(data.password, salt),
  );

  try {
    await writeUsers([...users, newUser]);
  } catch (error) {
    await SecureStore.deleteItemAsync(passwordKey);
    throw error;
  }

  return newUser;
}

// ---------- SIGN IN ----------
export async function loginUser(emailInput: string, password: string) {
  const email = normalizeEmail(emailInput);
  if (!email || !password) throw new Error("Please enter email and password.");

  const user = (await readUsers()).find((u) => u.email === email);
  if (!user) {
    throw new Error(
      "No account found with this email. Please create a new account.",
    );
  }

  if (!(await verifyPassword(user, password))) {
    throw new Error("Incorrect password.");
  }

  await SecureStore.setItemAsync(CURRENT_USER_KEY, email);
  return user;
}

// ---------- SESSION ----------
export async function getCurrentUser(): Promise<UserProfile | null> {
  const email = await SecureStore.getItemAsync(CURRENT_USER_KEY);
  if (!email) return null;

  const user = (await readUsers()).find((u) => u.email === normalizeEmail(email));
  if (!user) {
    await SecureStore.deleteItemAsync(CURRENT_USER_KEY);
    return null;
  }
  return user;
}

/** Logout only ends the session. The account stays so the user can sign in again. */
export async function logoutUser() {
  await SecureStore.deleteItemAsync(CURRENT_USER_KEY);
}

// ---------- PROFILE ----------
export async function updateUserProfile(
  email: string,
  updates: { name?: string; phone?: string; avatarUri?: string | null },
) {
  const users = await readUsers();
  const index = users.findIndex((u) => u.email === normalizeEmail(email));
  if (index === -1) throw new Error("User account not found.");

  users[index] = { ...users[index], ...updates };
  await writeUsers(users);
  return users[index];
}

// ---------- PASSWORDS ----------
/** Used by "Forgot password" on the sign-in screen (no old password needed). */
export async function changePassword(emailInput: string, newPassword: string) {
  const email = normalizeEmail(emailInput);
  if (newPassword.length < 8) {
    throw new Error("Password must contain at least 8 characters.");
  }

  const users = await readUsers();
  const user = users.find((u) => u.email === email);
  if (!user) throw new Error("No account found with this email.");

  const newSalt = await createSalt();
  user.passwordSalt = newSalt;

  await SecureStore.setItemAsync(
    await getPasswordKey(email),
    await hashPassword(newPassword, newSalt),
  );
  await writeUsers(users);
}

/** Used by Settings: the current password must be correct. */
export async function changePasswordWithCurrent(
  emailInput: string,
  currentPassword: string,
  newPassword: string,
) {
  const user = (await readUsers()).find(
    (u) => u.email === normalizeEmail(emailInput),
  );
  if (!user) throw new Error("User account not found.");
  if (!(await verifyPassword(user, currentPassword))) {
    throw new Error("Current password is incorrect.");
  }
  await changePassword(emailInput, newPassword);
}

// ---------- DELETE ACCOUNT (permanent) ----------
export async function deleteAccount(emailInput: string, password: string) {
  const email = normalizeEmail(emailInput);
  const users = await readUsers();
  const user = users.find((u) => u.email === email);
  if (!user) throw new Error("User account not found.");

  if (!(await verifyPassword(user, password))) {
    throw new Error("Incorrect password. Account was not deleted.");
  }

  await writeUsers(users.filter((u) => u.email !== email));
  await SecureStore.deleteItemAsync(await getPasswordKey(email));
  await SecureStore.deleteItemAsync(CURRENT_USER_KEY);
  await deleteFileIfExists(user.avatarUri);
  await deleteFavouritesFor(email);
}

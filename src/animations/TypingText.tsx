import { useEffect, useState } from "react";
import { StyleProp, Text, TextStyle } from "react-native";

type Props = {
  text: string;
  style?: StyleProp<TextStyle>;
  /** ms per character */
  speed?: number;
  /** ms to wait before typing starts */
  delay?: number;
  /** Show a blinking cursor while typing */
  cursor?: boolean;
  onDone?: () => void;
};

/** Types the text one character at a time, like someone is typing it live. */
export function TypingText({
  text,
  style,
  speed = 55,
  delay = 0,
  cursor = true,
  onDone,
}: Props) {
  const [count, setCount] = useState(0);
  const [blink, setBlink] = useState(true);

  useEffect(() => {
    setCount(0);
    let interval: ReturnType<typeof setInterval> | undefined;

    const starter = setTimeout(() => {
      let index = 0;
      interval = setInterval(() => {
        index += 1;
        setCount(index);
        if (index >= text.length) {
          if (interval) clearInterval(interval);
          onDone?.();
        }
      }, speed);
    }, delay);

    return () => {
      clearTimeout(starter);
      if (interval) clearInterval(interval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, speed, delay]);

  useEffect(() => {
    const id = setInterval(() => setBlink((b) => !b), 450);
    return () => clearInterval(id);
  }, []);

  const typing = count < text.length;
  const started = count > 0;

  return (
    <Text style={style}>
      {text.slice(0, count)}
      {cursor && (typing || started) ? (
        <Text style={{ opacity: typing || blink ? 1 : 0 }}>|</Text>
      ) : null}
    </Text>
  );
}

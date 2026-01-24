import { useState, useEffect, useCallback } from "react";

function useStorage<T>(
  key: string,
  defaultValue?: T | (() => T),
  storageObject?: Storage
): [T | undefined, React.Dispatch<React.SetStateAction<T | undefined>>, () => void] {
  const [value, setValue] = useState<T | undefined>(() => {
    const jsonValue = storageObject?.getItem(key);
    if (jsonValue != null) return JSON.parse(jsonValue);
    if (typeof defaultValue === "function") {
      return (defaultValue as () => T)();
    }
    return defaultValue;
  });
  // 2) effect
  useEffect(() => {
    if (!storageObject) return;
    if (value === undefined) {
      storageObject.removeItem(key);
    } else {
      storageObject.setItem(key, JSON.stringify(value));
    }
  }, [key, value, storageObject]);
  // 3) remove
  const remove = useCallback(() => setValue(undefined), []);
  // 4) return
  return [value, setValue, remove];
}

export function useLocalStorage<T>(key: string, defaultValue?: T | (() => T)) {
  return useStorage<T>(key, defaultValue, window.localStorage);
}

export function useSessionStorage<T>(key: string, defaultValue?: T | (() => T)) {
  return useStorage<T>(key, defaultValue, window.sessionStorage);
}

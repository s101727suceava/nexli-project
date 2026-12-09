import { useState } from "react";

type Props = {
  value: string;
  onChange: (value: string) => void;
  isRegister: boolean;
};

export function PasswordField({ value, onChange, isRegister }: Props) {
  const [show, setShow] = useState(false);
  return (
    <label>
      Password
      <div className="password-input">
        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required
          minLength={isRegister ? 8 : 1}
          placeholder={isRegister ? "At least 8 characters" : "Your password"}
          autoComplete={isRegister ? "new-password" : "current-password"}
        />
        <button type="button" onClick={() => setShow(!show)}>
          {show ? "Hide" : "Show"}
        </button>
      </div>
    </label>
  );
}

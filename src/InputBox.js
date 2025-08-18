import React, { useState } from "react";
import "./index.css";

const InputBox = React.memo(({
  id,
  label,
  type = "text",
  placeholder = "",
  value = "",
  required = false,
  disabled = false,
  onChange = () => { },
  onBlur = () => { },
  onFocus = () => { },
  message = "",
  className = "",
  style = {}
}) => {
  const [focused, setFocused] = useState(false);

  const inputClass = [
    "hs_input",
    disabled ? "hs_disabled" : "hs_enabled",
    focused && "hs_input--focused"
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={`hs_container ${className}`} style={style}>
      {label && (
        <label htmlFor={id} className="hs_label">
          {label} {required && <span className="hs_required">*</span>}
        </label>
      )}

      <input
        id={id}
        type={type}
        placeholder={placeholder || `Enter ${label}`}
        value={value}
        required={required}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        onBlur={(e) => {
          setFocused(false);
          onBlur(e);
        }}
        onFocus={(e) => {
          setFocused(true);
          onFocus(e);
        }}
        className={inputClass}
      />

      {message && (
        <div className="hs_input_message_required">
          {message}
        </div>
      )}
    </div>
  );
});

export default InputBox;

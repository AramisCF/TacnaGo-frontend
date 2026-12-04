import { useState } from "react";

export default function Avatar({ user }) {
  const [failed, setFailed] = useState("");
  const initials = (user.name || "?").trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase();
  return <span className="tg-avatar" aria-hidden="true">
    {user.avatar && failed !== user.avatar
      ? <img src={user.avatar} alt="" onError={() => setFailed(user.avatar)}/>
      : initials}
  </span>;
}

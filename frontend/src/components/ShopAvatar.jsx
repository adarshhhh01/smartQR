import { useState } from "react";

export default function ShopAvatar({ name, logoUrl }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="avatar">
      {logoUrl && !failed ? (
        <img src={logoUrl} alt="" onError={() => setFailed(true)} />
      ) : (
        <span aria-hidden="true">{name?.[0] || "?"}</span>
      )}
    </div>
  );
}

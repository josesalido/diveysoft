import Image from "next/image";
import { es } from "@/i18n/es";

type PersonAvatarProps = {
  firstName: string;
  lastName?: string;
  imageUrl?: string;
  size?: number;
};

export const getPersonInitials = (firstName: string, lastName?: string) => {
  const firstParts = firstName.trim().split(/\s+/).filter(Boolean);
  const lastParts = lastName?.trim().split(/\s+/).filter(Boolean) ?? [];

  if (firstParts[0] && lastParts[0]) {
    return `${Array.from(firstParts[0])[0]}${Array.from(lastParts[0])[0]}`.toUpperCase();
  }

  if (firstParts.length > 1) {
    return `${Array.from(firstParts[0])[0]}${Array.from(firstParts[1])[0]}`.toUpperCase();
  }

  return Array.from(firstParts[0] ?? "")
    .slice(0, 2)
    .join("")
    .toUpperCase();
};

export const getPersonFullName = (firstName: string, lastName?: string) =>
  [firstName, lastName].filter(Boolean).join(" ");

export default function PersonAvatar({
  firstName,
  lastName,
  imageUrl,
  size = 40,
}: PersonAvatarProps) {
  const fullName = getPersonFullName(firstName, lastName);
  const sizeClass = size === 40 ? "h-10 w-10" : "";
  const sizeStyle = size === 40 ? undefined : { width: size, height: size };

  if (imageUrl) {
    return (
      <Image
        width={size}
        height={size}
        src={imageUrl}
        alt={fullName}
        className={`${sizeClass} rounded-full object-cover`}
        style={sizeStyle}
      />
    );
  }

  return (
    <span
      className={`divey-user-initials-avatar ${sizeClass}`}
      style={sizeStyle}
      aria-label={`${es.common.initialsOf} ${fullName}`}
    >
      {getPersonInitials(firstName, lastName)}
    </span>
  );
}

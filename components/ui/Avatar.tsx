'use client';

const COLORS = [
  '#5e6ad2','#4e9a6d','#c97c3e','#b44d4d','#5b9bd5',
  '#9b6ac9','#3ea8a8','#c96a92','#7a8c3a','#5e7ab0',
];

interface AvatarProps {
  name: string;
  size?: number;
}

function getInitials(name: string) {
  const parts = name.split(' ');
  return parts.length > 1
    ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    : name.slice(0, 2).toUpperCase();
}

function getColor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return COLORS[Math.abs(hash) % COLORS.length];
}

export default function Avatar({ name, size = 20 }: AvatarProps) {
  const bg = getColor(name);
  const initials = getInitials(name);
  return (
    <div
      className="avatar"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.38,
        background: bg,
        border: '1.5px solid var(--color-canvas)',
      }}
      title={name}
    >
      {initials}
    </div>
  );
}

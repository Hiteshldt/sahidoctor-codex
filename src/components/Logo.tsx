/** SahiDoctor mark — speech bubble (you speak) + medical cross (we find the doctor). */
export default function Logo({ size = 36 }: { size?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/brand/logo.png" width={size} height={size} alt="" className="shrink-0 rounded-[28%]" />;
}

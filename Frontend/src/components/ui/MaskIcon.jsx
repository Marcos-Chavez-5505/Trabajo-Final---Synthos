export default function MaskIcon({ src, className = "", style }) {
  const url = `url(${JSON.stringify(src)})`;
  const mask = {
    WebkitMaskImage: url,
    maskImage: url,
    WebkitMaskRepeat: "no-repeat",
    maskRepeat: "no-repeat",
    WebkitMaskPosition: "center",
    maskPosition: "center",
    WebkitMaskSize: "contain",
    maskSize: "contain",
    ...style,
  };

  return (
    <span
      aria-hidden="true"
      style={mask}
      className={`inline-block bg-current ${className}`}
    />
  );
}
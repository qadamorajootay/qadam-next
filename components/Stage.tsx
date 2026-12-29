/** Marks where the 3D shoe should sit. The still picture shows only when 3D is unavailable. */
export default function Stage({ label }: { label?: string }) {
  return (
    <div className="stage" data-drag role={label ? 'img' : undefined} aria-label={label}>
      <img className="still" src="/shoe/still.webp" alt="" width={1000} height={654} loading={label ? 'eager' : 'lazy'} />
    </div>
  );
}

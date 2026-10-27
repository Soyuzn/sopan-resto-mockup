export default function DemoBanner({ name }: { name: string }) {
  return (
    <p className="bg-brand px-4 py-1.5 text-center text-xs font-medium text-onbrand">
      Contoh tampilan website untuk {name} oleh Sopan
    </p>
  );
}

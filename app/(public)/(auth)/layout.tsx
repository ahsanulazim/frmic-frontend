export const instant = false;

const layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <main
      className="min-h-dvh bg-[url(/images/auth-image.webp)] bg-cover flex items-center justify-center"
      data-theme="light"
    >
      <section className="w-full px-5">{children}</section>
    </main>
  );
};

export default layout;

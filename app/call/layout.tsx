interface Props {
    children: React.ReactNode;
}

const Layout = ({ children }: Props) => {
  return (
    <div className="flex h-screen w-screen flex-col bg-black text-white">
      {children}
    </div>
  );
};

export default Layout;
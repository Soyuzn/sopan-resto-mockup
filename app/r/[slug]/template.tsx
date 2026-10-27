// Templates remount on every navigation, so this gives a light enter transition per page.
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}

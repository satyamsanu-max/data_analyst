import { PublicHeader } from "./public-header";

/** A page anyone can open: signed in it sits in the app, signed out it brings its own header. */
export function PublicFrame({ signedIn, children }: { signedIn: boolean; children: React.ReactNode }) {
  if (signedIn) return children;
  return (
    <div className="min-h-screen">
      <PublicHeader />
      <main className="wrap pb-14 pt-5 sm:pt-7">{children}</main>
    </div>
  );
}

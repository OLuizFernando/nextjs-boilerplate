import Head from "next/head";
import Navbar from "components/Navbar";
import "styles/globals.css";

export default function App({ Component, pageProps }) {
  const appName = process.env.NEXT_PUBLIC_APP_NAME || "My App";
  const appDescription =
    process.env.NEXT_PUBLIC_APP_DESCRIPTION || "A Next.js application";

  return (
    <>
      <Head>
        <title>{appName}</title>
        <meta name="description" content={appDescription} />
        <link rel="icon" href="/icons/favicon.ico" />
      </Head>
      <Navbar />
      <div className="pt-13.25 flex flex-col min-h-screen">
        <Component {...pageProps} />
      </div>
    </>
  );
}

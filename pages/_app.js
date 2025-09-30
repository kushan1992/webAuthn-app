import { useEffect } from "react";
import Head from "next/head";
//import "../styles/globals.css";

function MyApp({ Component, pageProps }) {
  useEffect(() => {
    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      // Register service worker from /sw.js
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => {
          // Registration successful
          console.log("ServiceWorker registered: ", reg.scope);
        })
        .catch((err) => {
          console.warn("ServiceWorker registration failed: ", err);
        });
    }
  }, []);

  return (
    <>
      <Head>
        <meta name="theme-color" content="#0b3d91" />
        <link rel="manifest" href="/manifest.json" />
      </Head>
      <Component {...pageProps} />
    </>
  );
}

export default MyApp;

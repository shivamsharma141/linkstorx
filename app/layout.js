import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata = {
  title: "LinkStorX",
  description: "Link in bio and online store in one place.",
};

// 👇 Ye missing tha — mobile browsers ko batata hai ki
// page device ki actual width par render karo, desktop-width
// zoom-out karke mat dikhao. Isi se right-side gap aur
// overlapping/tiny text ka issue aa raha tha.
export const viewport = {
  width: "device-width",
  initialScale: 1,

};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={fontVariables}>
      <head>
        <link rel="preconnect" href="https://res.cloudinary.com" />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
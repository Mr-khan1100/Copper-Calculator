// src/components/ui/sonner/index.js
import React from "react";
import { Toaster as SonnerToaster } from "sonner";

/**
 * Named export `Toaster` so your existing import
 * `import { Toaster } from "./components/ui/sonner";`
 * works unchanged.
 */
export function Toaster() {
  return (
    <SonnerToaster
      // position: top-right | top-left | top-center | bottom-*
      position="top-right"

      // display a close button on hover
      closeButton

      // make success/error richer (more colorful)
      richColors

      // global toast options (default duration in ms)
      toastOptions={{
        duration: 4000,
      }}
      // You can pass other Sonner props here as needed.
    />
  );
}

export default Toaster;

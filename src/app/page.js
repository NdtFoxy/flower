import Navbar from "@/components/Navbar";
import FlowerGrid from "@/components/FlowerGrid";
import Cart from "@/components/Cart";

export default function Home() {
  return (
    <>
      <Navbar />
      <FlowerGrid />
      <Cart />
      <footer className="footer">
        © 2026 Bloom Shop. All rights reserved.
      </footer>
    </>
  );
}

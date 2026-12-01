import { Button } from "../components/ui";

export default function NotFound() {
  return (
    <div className="container-x grid min-h-[60vh] items-center gap-10 py-16 md:grid-cols-2">
      <img src="./images/mug.webp" alt="A mug that says Take your time" className="aspect-[4/3] w-full rounded-[2rem] object-cover" />
      <div>
        <p className="font-display text-8xl text-caramel">404</p>
        <h1 className="mt-2 font-display text-5xl">This page spilled</h1>
        <p className="mt-3 text-lg text-dust">Take your time. Let's find you a fresh cup.</p>
        <div className="mt-8 flex gap-3"><Button to="/">Home</Button><Button to="/menu" variant="outline">Menu</Button></div>
      </div>
    </div>
  );
}

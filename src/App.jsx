
import { BrowserRouter, Routes, Route } from "react-router-dom";
import CopperCalculator from "./components/CopperCalculator";
import { Toaster } from "./components/ui/sonner";
import "./index.css";

 function App() {
  console.log("App component rendered");
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<CopperCalculator />} />
        </Routes>
      </BrowserRouter>
      <Toaster />
    </div>
  );
}
export default App;



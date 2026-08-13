import { Provider } from "react-redux";
import { store } from "./store/store";
import ComplaintForm from "./components/ComplaintForm";
import AIAssistantPanel from "./components/AIAssistantPanel";
import "./App.css";

function App() {
  return (
    <Provider store={store}>
      <div className="app-layout">
        <ComplaintForm />
        <AIAssistantPanel />
      </div>
    </Provider>
  );
}
export default App;



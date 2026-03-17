import {Header} from './components/header';
import './App.css';
import { MainContainer } from './components/MainContainer';

const App = () =>{
  return (
       <div className="App  min-h-screen bg-gray-100 ">
        <Header />
        <MainContainer />
    </div>
  );
}

export default App

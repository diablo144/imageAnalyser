  import React, { useState } from 'react';
import { GoogleGenerativeAI} from '@google/generative-ai';

export const MainContainer = () => {

  const [image,setImage] = useState<File | null>(null);
  const [loading,setLoading] = useState(false);
  const [result,setResult] = useState("");
  const handleInputImage  = (e : React.ChangeEvent<HTMLInputElement>)=>{
    if(e.target.files && e.target.files[0]){
      console.log(e.target.files[0]);
      setImage(e.target.files[0]);
    }
  }

  const fileToGenerateParts = async(file: File) : Promise<{inlineData:{data:string ,mimeType:string}}> =>{
    return new Promise ((resolve,reject)=>{
      const reader = new FileReader();
      reader.onload = ()=>{
        const base64data = reader.result as string;
        const base64content = base64data.split(",")[1];
         resolve({
           inlineData:{
             data:base64content,
             mimeType: file.type
           }
         });

      }
      reader.onerror = reject;
      reader.readAsDataURL(file);
    }); 
  }


  const identifyImage = async (additionalPrompt:string ="")=>{
    if(!image) return;


    setLoading(true);
    setResult("");

    const genAI = new GoogleGenerativeAI(import.meta.env.VITE_APP_GEMINI_API_KEY);

    const model = genAI.getGenerativeModel({
      model:"gemini-2.5-flash",
    });
     try{
      const imageParts = await fileToGenerateParts(image);

      const result = await model.generateContent([
        `Identify the content of the image in detail with important info including a brief explanation about the image. ${additionalPrompt}`,
        imageParts,
      ]);
      const response = await result.response;
      const text = response
      .text()
      .trim()
      .replace(/````/g, '')
      .replace(/\*\*/g, '')
      .replace(/\^/g,'')
      .replace(/-\s*/g,'')
      .replace(/\n\s*\n/g,'\n')
      .replace(/\*/g,'');
      setResult(text);
     }
     catch(error){
        console.log("Error identifying",error);
     }
     finally{
      setLoading(false);
     }
  }
  return (
    <main className="container mx-auto w-full px-6 md:px-4 lg:px-8 py-12">
      <div className="bg-white shadow-xl rounded-lg overflow-hidden">
        <div className="p-10">
          <h2 className="text-3xl font-extrabold text-indigo-700 text-center mb-8">
            Identify Your Image
          </h2>

          <div className="mb-9">
            <label
              className="text-indigo-700 font-bold mr-5"
              htmlFor="Image-upload"
            >
              Upload An Image
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleInputImage}
              id="Image-upload"
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:text-indigo-700 file:bg-indigo-50  hover:file:bg-indigo-100 transition duration-75 ease-in-out m-0"
            />
          </div>
          {
            image && (
              <div className="mb-6 flex justify-center">
                <img src={URL.createObjectURL(image)} alt="uploaded image"   className="rounded-lg w-80 h-80 object-contain"/>
                </div>
            )
          }

          <button type="button" onClick={()=>{identifyImage()}} disabled={!image || loading} className="w-full bg-indigo-700 hover:bg-indigo-800 text-white font-bold py-3 px-6 rounded-lg transition duration-150 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {
            loading ? "Identifying..." : "Identify Image"
          }
          </button>
        </div>
        {result && (
          <div className="bg-white p-8border-t border-blue-100 ml-10 shadow-inner">
            <h3 className="text-2xl font-bold text-black mb-4">
              Identification Result:
            </h3>
          <div className='w-full'>
            {result.split('\n').map((line,index)=>{
              if(line.startsWith("Important:") || line.startsWith("Other Information:")) {
                return (
                  <h4 key={index} className="text-xl font-semibold mt-4 mb-2 text-black  ">{line}</h4>
                );
              } else if (line.match(/^\d+\./)) {
                return (
                  <li key={index} className="ml-6 list-decimal text-black ">{line.replace(/^\d+\.\s*/, '')}</li>
                );
              }
              else if(line.trim() !==""){
                return (
                  <p key={index} className="text-black mb-2">{line}</p>
                );
              }
            })}
          </div>
          </div>
        )}

      </div>
    </main>
  );
};

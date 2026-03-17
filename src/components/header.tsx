export const Header = ()=>{
  return (
       <header className="bg-white shadow-sm ">
        <div className="container mx-auto px-6 md:px-4 lg:px-8 max-h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img src="/svg/img.svg" alt="logo" className="h-12 w-12 object-contain" />
            <h1 className="text-xl font-extrabold text-indigo-700 animate-bounce">IMAGE IDENTIFIER</h1>
          </div>
          
        </div>
      </header>
  );
}
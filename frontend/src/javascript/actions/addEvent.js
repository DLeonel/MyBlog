export function initTheme() {
  const keyRegister = "themeGlobal"; //Chave usada para indetificar o tema armazanado o localStorage
  const backgroundGlobal = document.querySelector("[data-theme]");
  const themeIcon = document.querySelector("#theme-icon");
  const btnThemeToggle = document.querySelector("#theme-toggle");

  const writeInLocaStorage = (value) => {
    localStorage.setItem(keyRegister, value);
  };
  const verify = (key) => {
    return localStorage.getItem(key);
  };
    const updateDataset=(modeSeleted)=>{
       if(backgroundGlobal) backgroundGlobal.dataset.theme = modeSeleted;
    }
    const classToggle =(themeCurrent)=>{
      if( !themeIcon ) return;
        if( !themeCurrent || !themeIcon) return;
        if (themeCurrent === "light") {
          themeIcon.classList.remove("bi-brightness-high");
          themeIcon.classList.add("bi-moon-stars");
        } else {
          themeIcon.classList.remove("bi-moon-stars");
          themeIcon.classList.add("bi-brightness-high");
        }
    }

    const updateRegister = ( themeSeleted ) => {
        writeInLocaStorage(themeSeleted);
    }

  btnThemeToggle.addEventListener("click",() =>{
    const theme = backgroundGlobal.dataset.theme;
    if (theme === "light") {
      updateDataset( "dark" );
      classToggle( theme )
      updateRegister("dark")
    } else {
        updateDataset("light");
        classToggle(theme);
        updateRegister("light");
    }
  });
  
  const memory = verify(keyRegister);
  if (!memory) writeInLocaStorage(backgroundGlobal.dataset.theme);
  else { backgroundGlobal.dataset.theme = memory;
    classToggle()
  }
}

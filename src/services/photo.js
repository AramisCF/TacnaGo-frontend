export async function readPhoto(file){
  if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>10*1024*1024)throw new Error("Selecciona una imagen JPG, PNG o WebP de hasta 10 MB.");
  const image=await createImageBitmap(file);
  try {
    const ratio=Math.min(1,900/Math.max(image.width,image.height));
    const canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.round(image.width*ratio));canvas.height=Math.max(1,Math.round(image.height*ratio));
    canvas.getContext("2d").drawImage(image,0,0,canvas.width,canvas.height);
    return canvas.toDataURL("image/jpeg",0.7);
  }finally{image.close();}
}

const uploadBtn = document.getElementById('uploadBtn');
const imageInput = document.getElementById('imageInput');
const resultImg = document.getElementById('resultImg');

const backendUrl = 'http://127.0.0.1:8000/predict/';

uploadBtn.addEventListener('click', async () => {
    const file = imageInput.files[0];
    if(!file){
        alert('Please select an image first!'); 
        return;
    }

    const formData = new FormData();
    formData.append('file', file);

    try{
        const response = await fetch(backendUrl, {
            method: 'POST',
            body: formData
        });

        if(!response.ok){
            throw new Error('Error from the server');
        }

        //get the png
        const blob = await response.blob(); 
        const url = URL.createObjectURL(blob);
        resultImg.src = url;
    }catch(error){
        console.error(error); 
        alert('Failed to get prediction from backend');
    }
});
clone the repo

make sure that in the terminal you are in the right directory
cd fruits-object-detection-1

make sure python is installed
python3 -m pip --version

install the requirements from requirements.txt
python3 -m pip -r backend/requirements.txt

backend run:
run the server with uvicorn
python3 -m uvicorn backend.main:app --reload 

actual run (with both the backend and frontend and with the ml deployment):
Open the frontend index.html in the browser (or run a simple local server).
Example using Python:
cd frontend
python3 -m http.server 5500

NOTE!!!: FOR NOW, the webcam isnt live, it will send the frame

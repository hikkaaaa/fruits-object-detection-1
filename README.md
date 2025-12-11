clone the repo

make sure that in the terminal you are in the right directory
cd fruits-object-detection-1

make sure python is installed
python3 -m pip --version

install the requirements from requirements.txt
python3 -m pip -r backend/requirements.txt

backend/actual run:
run the server with uvicorn
python3 -m uvicorn backend.main:app --reload 

to dos:
enhance the frontend
enhance the model to a better accuracy

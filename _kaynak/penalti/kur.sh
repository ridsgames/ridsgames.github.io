set -e
BL=${1:-bl}
mkdir -p $BL/out $BL/gor
cp -r "$(dirname "$0")/src" $BL/
cp "$(dirname "$0")"/gor/* $BL/gor/
apt-get install -y libopengl0 || true
python3 -m venv $BL/venv
$BL/venv/bin/pip install numpy==2.5.5 scipy==1.18.1 scikit-image==0.26.0 pymeshlab==2025.7.post1 bpy==5.3.1 pillow==13.0.0
cp /home/user/ridsgames.github.io/penalti/js/three.min.js $BL/gor/

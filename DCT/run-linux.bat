@echo off
wsl -d Ubuntu bash -c "cd /mnt/d/dotoritools/DCT && sed -i 's/\r$//' build-linux.sh && bash build-linux.sh"

Write-Host "Stopping Node.js processes..."
Stop-Process -Name "node" -Force -ErrorAction SilentlyContinue

Write-Host "Cleaning up directories..."
Remove-Item -Recurse -Force node_modules -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force .next -ErrorAction SilentlyContinue

Write-Host "Installing dependencies..."
npm install

Write-Host "Generating Prisma Client..."
npx prisma generate

Write-Host "Done! You can now run 'npm run dev'."

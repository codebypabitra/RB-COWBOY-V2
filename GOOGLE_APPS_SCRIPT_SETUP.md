# ROBOMANIA 2K27 — Google Sheets & Google Drive Backend Setup (Vercel Ready)

All registration, authentication, team dashboard CRUD, password recovery, and file uploads (payment receipts & member avatars) are handled directly by **Google Apps Script + Google Sheets + Google Drive**.

## Step 1: Create the Google Sheet & Apps Script
1. Open [Google Sheets](https://sheets.new) and create a new spreadsheet (e.g. `ROBOMANIA 2K27 Database`).
2. Click **Extensions → Apps Script**.
3. Delete any starter code in `Code.gs`, paste the full contents of `/google-apps-script/Code.gs`, and press **Ctrl+S / Cmd+S** to save.
4. *(Optional)* To store uploaded images in a specific Google Drive folder, paste its Folder ID into `CONFIG.DRIVE_FOLDER_ID`. If left blank, the script automatically creates `ROBOMANIA2K27_Uploads/Payment_Receipts` and `ROBOMANIA2K27_Uploads/Member_Avatars` in your Google Drive.

## Step 2: Initialize Tabs & Permissions
1. In the Apps Script editor toolbar, select **`setupSheets`** from the function dropdown and click **Run**.
2. Grant the requested permissions (**Google Sheets**, **Google Drive**, and **MailApp** for password reset emails).
3. Verify your spreadsheet now has `Teams`, `Members`, `Sessions`, and `ResetTokens` tabs.

## Step 3: Deploy as Web App
1. Click **Deploy → New deployment**.
2. Select type: **Web app**.
3. Set:
   - **Execute as**: `Me`
   - **Who has access**: `Anyone`
4. Click **Deploy** and copy the **Web app URL** (`https://script.google.com/macros/s/.../exec`).

## Step 4: Configure Vercel / Local Environment
Add the copied URL as an environment variable:
- **Vercel Dashboard → Project Settings → Environment Variables**:
  - Name: `VITE_GAS_WEB_APP_URL`
  - Value: `https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec`
- **Local `.env`**:
  ```env
  VITE_GAS_WEB_APP_URL="https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec"
  ```
Redeploy on Vercel after saving the environment variable.

## Step 5: Organizer Admin Console (`/admin`)
- Open **`/admin`** on your site to view all registered teams, uploaded Google Drive payment screenshots, member avatars, PPT/video links, and live stats in real time.
- **Default Passkey**: `ROBOMANIA2K27_ADMIN` (recommended: set a custom `ADMIN_PASSKEY` under Apps Script **Project Settings → Script Properties** or update `CONFIG.ADMIN_PASSKEY` in `Code.gs`).
- Whenever you edit `Code.gs`, go to **Deploy → Manage deployments → Edit → Version: New version → Deploy** so the live Web App `/exec` URL serves the updated endpoints.


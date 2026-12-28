# ValU mobile demo

Use fictional profiles and simulated payments only. The version behavior, customer journeys, merchant offers and commercial outcomes illustrate a demonstration. They do not describe a verified defect in ValU’s product.

## Start a session

Open the site root, enter a fictional name and use a fresh profile number for each row below. Expand **Session options**, select the scenario and choose **Sign in**. Switch profiles from **Account → Sign out**. Using the same name and number on this browser restores that profile and its receipts. Use **Reset demo profile** only when you intend to clear the selected local history.

The proposed GitHub Pages paths below depend on confirming the repository name and publishing the files.

| Entry | Path |
|---|---|
| Normal sign-in | `/valu-demo/` |
| Standalone treatment | `/valu-demo/#/preview/home-recovery` |
| Direct preview | `/valu-demo/preview/home-recovery/` |

## Repayment walkthrough

Start on Home and select **Pay installment**. Review the outstanding balance and due date. Open **View terms** if desired, close it and choose a payment method. On the review screen, check the amount and tap **Confirm payment**.

| Profile | Session | Presenter actions and expected result |
|---|---|---|
| 1 | Egypt · 10.7.0 · defect | Choose Vodafone Cash. When the operation is unavailable, tap **Try again** a few seconds apart and then in a short burst. No new submission occurs. Select **Leave payment** and confirm Home still shows the unpaid installment. Browse normally before signing out. |
| 2 | Egypt · 10.6.0 | Repeat with Vodafone Cash. Confirm the payment and review the receipt. |
| 3 and 4 | Egypt · one profile per version | Choose Card and confirm. Return Home and check the remaining balance. Refresh the receipt to verify it cannot post twice. |
| 5 | Egypt · 10.7.0 · recovery | Choose Vodafone Cash. After the failure, select **Leave payment** and return Home. In an assigned control session use the usual payment action. In an assigned treatment session choose **Pay with card**, review the same amount and confirm. The first choice remains Vodafone Cash. |
| 6 | Jordan | Select eFAWATEERcom, confirm the amount in JOD and view the receipt. The Egyptian wallet test and campaigns do not apply. |

The historical defect demonstration has an intentionally unresponsive retry. The recovery experiment uses a working retry in both arms. Eligibility requires an explicit exit from a failed payment and a return to Home with the same installment still due. A pending or unknown transaction should never prompt another charge.

### Show the treatment on demand

Open the standalone treatment path in a separate tab. No sign-in is required. Choose **Pay with card**, confirm and check the receipt. Reopen the preview and choose **Try Vodafone Cash again** to demonstrate wallet recovery. The preview uses fictional in-memory state and sends no analytics, Replay or experiment events. Keep it separate from the measured experiment.

## Acquisition walkthrough

Use a fresh Egypt acquisition profile for each source. Select the source in Session options before signing in. Tap the sponsored creative, install the demo app, complete registration and accept the credit limit. Open a product in Shop’IT, review the six-installment plan and confirm the purchase. View the receipt and choose **View my installments**. Preview the due date, then pay using Card.

| Profile | Source | Example purchase | Monthly installment | Simulated install cost |
|---|---|---|---:|---:|
| 7 | Meta | B.TECH · EGP 12,000 | EGP 2,000 | EGP 45 |
| 8 | Google | 2B · EGP 9,000 | EGP 1,500 | EGP 60 |
| 9 | TikTok | Amazon Egypt · EGP 15,000 | EGP 2,500 | EGP 35 |

Compare spend per distinct first buyer by source. The cost is counted once at installation. Financed purchase volume and subsequent collections are separate amounts.

## B.TECH reactivation walkthrough

| Profile | Session | Presenter actions and expected result |
|---|---|---|
| 10 | B.TECH offer | Open the simulated notification, choose **Shop B.TECH** and confirm the EGP 12,000 purchase. Verify one EGP 250 cashback credit. |
| 11 | Holdout | Visit Shop’IT directly and choose the same B.TECH product. No campaign notification or cashback should appear. |
| 12 | B.TECH offer | Leave the notification unopened. This customer still counts in the qualified audience. |
| 13 | Ineligible | Verify that the recent buyer has no campaign notification or qualification. |

Compare repeat purchases within seven days across all qualified customers in each group. The offer is simulated locally. No customer message is delivered.

## Manual publication through GitHub

Publish only after authorization and after the four integrations are configured for the intended project. Confirm the repository name and visibility first. Keep private credentials, historical payloads, QA, screenshots, tools and design files outside the upload. GitHub’s web uploader ignores .gitignore exclusions.

1. On GitHub, sign in to **khaledismail-sandbox**. Open the approved repository. If it does not exist, choose **New repository**, confirm the owner, enter the agreed name (proposed `valu-demo`), select the approved visibility and choose **Create repository**.
2. On **Code**, choose **Add file → Upload files**. For an empty repository choose **uploading an existing file**.
3. In Finder open **GPT Files**. Press **Command + Shift + .** to show hidden files. Drag the files and folders inside GPT Files into GitHub. Keep the directory structure. Confirm **index.html**, **404.html** and **.nojekyll** appear at the repository root. If the uploader omits **.nojekyll**, use **Add file → Create new file**, enter **.nojekyll** and commit an empty file.
4. Review the file list and choose **Commit changes** on **main**. In **Settings → Pages**, select **Deploy from a branch**, **main** and **/ (root)**, then **Save**.
5. Wait for GitHub Pages to display its published address. Open that address and confirm normal sign-in is first. In another tab open the same base address followed by `#/preview/home-recovery`. Test refresh, Back, navigation and styling on both desktop and mobile.
6. Once live recording is approved, verify the project, SDK configuration, masking and geography. Check real event delivery, assignment, exposure, session continuity and playback from the intended funnel drop-off. A local rehearsal alone cannot verify these checks.

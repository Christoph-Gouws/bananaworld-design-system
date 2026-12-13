# Decision needed — CR-DESIGN-SYSTEM-031 (monthly tidy-up of the shared screen kit)

**The work is finished and tested. One thing blocks sending it on: an old warning about a large part of the document top band.**

## What happened
- This month's tidy-up is done. The two old check-copies of the document top band and the page-turning bar now use a saved record of what they drew. A change to a shared button or box will now show up in the checks. All 1231 checks pass. No app is touched, and no staff screen changes.
- Our safety net on this branch refuses to send the work while it finds an open warning in a file this session opened. The file is `DocumentHeader.tsx`, the document top band, and the warning is that one part of it does too many jobs. I opened that file to test the checks, then put it back exactly as it was. The warning was already there before this work.
- Fixing it properly means splitting the document top band into smaller pieces. That is a bigger change than the one you approved, and it touches a screen the warehouse uses every day.

## Options
1. **Accept the warning for this month, and note it as known.** The work goes out as approved. The split becomes next month's tidy-up. *(My recommendation.)*
2. **Split the document top band now, in this same change.** It is protected by the new checks, but it is more work and more risk than you approved, on a busy screen.
3. **Do nothing yet.** The work waits on this branch until you choose.

## My recommendation
Option 1. Nothing staff see changes, the old warning is not something this work made worse, and the split is already written up as a separate option for you to pick later.

## What I need from you
Reply with 1, 2 or 3. If you pick 1, I will record the accepted warning in the decision log and send the change on.

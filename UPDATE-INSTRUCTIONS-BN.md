# Gaming Platform — Universal Fullscreen & Mobile Fix

এই আপডেটে:

- Search component-কে native `<form>` থেকে accessible `role="search"` container-এ রাখা হয়েছে, যাতে browser extension-এর injected attribute form hydration mismatch না ঘটায়। Search input-এর Enter key ও Search button দুটোই কাজ করে। Wrapper-এ সীমিত `suppressHydrationWarning` আছে শুধু extension-injected harmless attribute mismatch-এর জন্য।
- Published Game Card এবং Recently Played card থেকে game open করলে click handler-এর মধ্যেই Fullscreen request করা হয়।
- Browser native Fullscreen API অনুমতি না দিলে sessionStorage + fixed CSS fullscreen fallback কাজ করে।
- Exit Fullscreen করলে Game pause হয় এবং Game Details Page আবার দেখা যায়।
- Shared game panel ও viewport-এর mobile, narrow-screen এবং landscape responsive rules শক্ত করা হয়েছে।
- Sort & Flow 3D-এর catalog, registry, artwork, tests ও files সরানো হয়েছে, কারণ game folder delete করার পর stale dynamic import Build Error তৈরি করছিল।

## Apply on Windows

1. Development server বন্ধ করো (`Ctrl + C`)।
2. ZIP-এর সব ফাইল project root-এ extract করো, যেমন `D:\web game\gaming-platform`।
3. PowerShell-এ project root থেকে চালাও:

```powershell
powershell -ExecutionPolicy Bypass -File .\APPLY-UPDATE.ps1
```

4. এরপর চালাও:

```powershell
npm run typecheck
npm run lint
npm run test
npm run build
```

5. সব ঠিক থাকলে:

```powershell
npm run dev
```

## Fullscreen note

Fullscreen API কেবল সরাসরি user interaction (Game Card click)-এর সময় request করা যায়। Browser/device native Fullscreen API support না করলে CSS fullscreen fallback ব্যবহার হবে; কিছু mobile browser-এ browser address bar পুরোপুরি লুকানো নাও যেতে পারে।

## Hydration note

`__gcruniqueid` সাধারণত browser extension বা injected browser script-এর attribute। Search component-এ form সরানো হয়েছে এবং search wrapper-এ সীমিত hydration-warning suppression যোগ করা হয়েছে। যদি অন্য element-এ hydration error থাকে, Incognito/Extensions বন্ধ করে পরীক্ষা করো; unrelated hydration errors suppress করা হয়নি।

## Testing

এই ZIP-এ source changes ও automated tests update করা হয়েছে। তোমার Windows environment-এ `typecheck`, `lint`, `test`, `build` এবং manual desktop/mobile checks চালিয়ে final verification করতে হবে।

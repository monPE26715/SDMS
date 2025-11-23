$file = "d:\Downloads\SDMS\src\routes\sport-scoreboard\+page.svelte"
$content = Get-Content $file -Raw

# Fix 3rd place and Grand Final matches
$content = $content -replace '(<div class="w-full max-w-sm">[^<]*<div[^>]*class="relative rounded-2xl border-4 p-6 shadow-2xl transition-all duration-300 \{currentStage\(\) === ''final''[^>]*>[^<]*)<div class="mb-6 text-center">', '$1{#if currentStage() === ''final''}<!-- Animated border overlay --><div class="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none"><div class="absolute inset-0" style="background: linear-gradient(90deg, transparent 0%, transparent 45%, rgba(251, 191, 36, 0.5) 50%, transparent 55%, transparent 100%); animation: border-run 2s linear infinite;"></div></div>{/if}<div class="mb-6 text-center relative z-10">'

# Fix Semi-final 2
$content = $content -replace '(รอบรองชนะเลิศ 2[^<]*</div>[^{]*){#if currentStage\(\) === ''semi''[^}]*}[^<]*<span[^>]*>[^<]*กำลังแข่ง[^<]*</span>[^{]*{/if[^}]*}[^<]*</div>[^<]*<div class="space-y-4">', 'รอบรองชนะเลิศ 2</div>{#if currentStage() === ''semi''}<span class="badge badge-warning badge-sm mt-2 font-bold">กำลังแข่ง</span>{/if}</div><div class="space-y-4 relative z-10">'

Set-Content $file -Value $content -NoNewline

Write-Host "Animation fixes applied successfully!"

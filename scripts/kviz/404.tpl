<!doctype html>
<html lang="hr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>Stranica nije pronađena | KvizToGo</title>
<script>
  // Only named quizzes move. Never redirect an unknown URL or a missing new file.
  const quizzes = <!--QUIZ_NAMES-->;
  const match = location.pathname.match(/^\/(KvizToGoGit\/)?([a-z0-9-]+)(?:\.html)?\/?$/i);
  if (match && quizzes.includes(match[2])) {
    const target = new URL(location.href);
    target.pathname = "/" + (match[1] || "") + "kvizovi/" + match[2] + ".html";
    location.replace(target.href);
  }
</script>
<style>
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b1220;color:#f7faff;font:16px/1.5 system-ui;text-align:center}
main{padding:1.5rem}h1{font-size:1.45rem}a{display:inline-block;color:white;background:#235cc9;padding:.75rem 1.25rem;border-radius:2rem;text-decoration:none;font-weight:700}
</style>
</head>
<body>
<main>
<h1>Stranica nije pronađena</h1>
<a id="quizzes" href="https://kviztogo.com/online-kviz">Svi kvizovi</a>
</main>
<script>
  if (location.pathname.startsWith("/KvizToGoGit/")) {
    document.getElementById("quizzes").href = "/KvizToGoGit/kvizovi/online-kviz.html";
  }
</script>
</body>
</html>

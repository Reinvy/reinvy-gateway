const $ = (s) => document.querySelector(s);
$("form").onsubmit = async (e) => {
  e.preventDefault();
  const headers = {
    Authorization: "Bearer " + $("input").value.trim(),
    "Content-Type": "application/json",
  };
  $("input").value = "";
  $("section").hidden = $("h2").hidden = true;
  $("ul").replaceChildren();
  $("p").textContent = "Memuat…";
  try {
    const [usage, sessions] = await Promise.all([
      fetch("/v1/usage", { headers }),
      fetch("/v1/workspace", {
        method: "POST",
        headers,
        body: JSON.stringify({ action: "sessions" }),
      }),
    ]);
    if (!usage.ok || !sessions.ok) throw Error();
    const { data } = await usage.json();
    $("p").textContent = "Periode " + data.period + " UTC";
    document
      .querySelectorAll("strong")
      .forEach(
        (el, i) =>
          (el.textContent = [
            data.total_requests,
            data.total_tokens,
            data.estimated_cost_usd,
          ][i]),
      );
    for (const { name } of (await sessions.json()).data) {
      const row = document.createElement("li");
      row.textContent = name;
      $("ul").append(row);
    }
    $("section").hidden = $("h2").hidden = false;
  } catch {
    $("p").textContent = "Gagal memuat. Periksa token dan koneksi.";
  }
};

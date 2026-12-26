
document.addEventListener("DOMContentLoaded", async () => {
  const supabase = window.supabaseClient;

  if (!supabase) {
    window.location.href = "admin.html";
    return;
  }

  try {
    const { data: { session }, error: sessionError } =
      await supabase.auth.getSession();

    if (sessionError || !session) {
      window.location.href = "admin.html";
      return;
    }

    const { data: admin, error: adminError } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", session.user.id)
      .maybeSingle();

    if (adminError || !admin) {
      await supabase.auth.signOut();
      window.location.href = "admin.html";
      return;
    }

    // Admin is authenticated and authorized.
    document.body.classList.add("admin-authorized");

    const emailElement = document.getElementById("adminEmail");
    if (emailElement) {
      emailElement.textContent = session.user.email;
    }

    const logoutButton = document.getElementById("logoutButton");

    if (logoutButton) {
      logoutButton.addEventListener("click", async () => {
        await supabase.auth.signOut();
        window.location.href = "admin.html";
      });
    }

  } catch (error) {
    console.error("Dashboard authentication error:", error);
    await supabase.auth.signOut();
    window.location.href = "admin.html";
  }
});

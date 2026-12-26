
document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  const loginButton = document.getElementById("loginButton");
  const loginMessage = document.getElementById("loginMessage");

  if (!loginForm || !window.supabaseClient) {
    console.error("Supabase client not initialized.");
    return;
  }

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    loginButton.disabled = true;
    loginButton.textContent = "PLEASE WAIT...";
    loginMessage.textContent = "";

    try {
      const { data, error } =
        await window.supabaseClient.auth.signInWithPassword({
          email,
          password
        });

      if (error) throw error;

      const { data: admin, error: adminError } =
        await window.supabaseClient
          .from("admin_users")
          .select("user_id")
          .eq("user_id", data.user.id)
          .maybeSingle();

      if (adminError) throw adminError;

      if (!admin) {
        await window.supabaseClient.auth.signOut();
        throw new Error("You are not authorized to access the dashboard.");
      }

      loginMessage.style.color = "green";
      loginMessage.textContent = "Login successful!";

      window.location.href = "dashboard.html";

    } catch (error) {
      loginMessage.style.color = "#800020";
      loginMessage.textContent =
        error.message || "Something went wrong. Please try again.";

    } finally {
      loginButton.disabled = false;
      loginButton.textContent = "LOGIN";
    }
  });
});

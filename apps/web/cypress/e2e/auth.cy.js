describe("Authentication Flow", () => {
  it("should load the login page", () => {
    cy.visit("/login");
    cy.contains("Sign in to your account").should("be.visible");
  });

  it("should allow user registration", () => {
    cy.register("Test User", "test@example.com", "password123");
    // Assuming redirect to profile builder after registration
    cy.url().should("include", "/profile-builder");
  });

  it("should allow user login", () => {
    cy.login("test@example.com", "password123");
    // Assuming successful login redirects to swipe page
    cy.url().should("include", "/swipe");
  });
});

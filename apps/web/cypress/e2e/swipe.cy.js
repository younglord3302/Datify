describe("Swiping Flow", () => {
  beforeEach(() => {
    cy.login("test@example.com", "password123");
  });

  it("should display potential matches", () => {
    cy.get('[data-cy="profile-card"]').should("be.visible");
  });

  it("should allow swiping right (like)", () => {
    cy.get('[data-cy="like-button"]').click();
    // Check if next profile appears or match notification
    cy.get('[data-cy="profile-card"]').should("be.visible");
  });

  it("should allow swiping left (dislike)", () => {
    cy.get('[data-cy="dislike-button"]').click();
    cy.get('[data-cy="profile-card"]').should("be.visible");
  });
});

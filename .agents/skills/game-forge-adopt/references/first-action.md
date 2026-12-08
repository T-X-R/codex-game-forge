# Offer one next repair after the plan is saved

Choose the first applicable branch; reuse an already selected repair and its exact
authorization. A plan write authorizes no additional repair by itself.

If unknown required inputs prevent compatibility, say so and offer resolving the
specific missing input rather than the clean-compatible branch. Execute only the
chosen action, preserving the selected workflow's own consequential decisions.
Do not chain through the entire plan without scope authorization. Return the actual
saved plan path, performed action/result (or declined/unavailable), and how to
rerun `$game-forge-adopt`; no fabricated adoption result or stage advancement.

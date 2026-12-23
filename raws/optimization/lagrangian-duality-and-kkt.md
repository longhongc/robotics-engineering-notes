# Lagrangian Duality and KKT Conditions: A Geometric Understanding

## Bending the objective landscape

Consider the constrained minimization problem (the **primal problem**):

\[
p^*=\min_x f(x)\quad\text{subject to}\quad g_i(x)\leq 0,\quad h_j(x)=0.
\]

Instead of searching directly within the feasible region, we introduce the Lagrangian:

\[
\mathcal L(x,\lambda,\nu)
=f(x)+\sum_i\lambda_i g_i(x)+\sum_j\nu_j h_j(x).
\]

For inequalities of the form \(g_i(x)\leq 0\), we use \(\lambda_i\geq 0\). Equality multipliers \(\nu_j\) can have either sign. For most of the discussion, I omit the equality terms to keep the notation simple.

My way of thinking about Lagrange multipliers is that they **bend the original objective landscape so that a constrained minimum becomes an unconstrained global minimum**, without changing the cost at that point.

For a single inequality constraint, increasing a nonnegative multiplier:

- Raises the cost of points that violate the constraint, where \(g(x)>0\).
- Lowers the cost of points strictly inside the feasible region, where \(g(x)<0\).
- Leaves the cost unchanged on the constraint boundary, where \(g(x)=0\).

This means that increasing the multiplier is not necessarily better. Too little bending can leave an infeasible point with a lower cost than the primal optimum; too much bending can push a feasible interior point below the primal optimum.

For example, minimize \(f(x)=(x-2)^2\) subject to \(x\leq 0\). The primal optimum is \(x^*=0\), with \(p^*=4\). The Lagrangian is \(\mathcal L(x,\lambda)=(x-2)^2+\lambda x\).

![Three Lagrangian landscapes for lambda equal to 2, 4, and 6; their minima occur at x equal to 1, 0, and -1, respectively.](assets/lagrangian-bending.png)

*At the right multiplier, \(\lambda^*=4\), the objective is bent just enough that the original constrained optimum also minimizes the Lagrangian over all x. Its original cost is preserved. Other multipliers in this example give a strictly lower Lagrangian minimum.*

The goal is therefore not simply to punish infeasible points. It is to find a multiplier that makes the lowest point of the modified landscape reach the original constrained optimal value.

## The central inequality: why the optimality certificate works

Suppose we find a candidate \(\hat x\) and a multiplier \(\lambda^*\). We want to prove that the candidate is globally optimal for the primal problem.

The entire argument can be understood through the following inequality, where \(z\) is **any feasible point**:

\[
\underbrace{f(\hat x)}_{\text{Candidate cost}}
\overset{(1)}{=}
\mathcal L(\hat x,\lambda^*)
\overset{(2)}{\leq}
\mathcal L(z,\lambda^*)
\overset{(3)}{\leq}
\underbrace{f(z)}_{\text{Any feasible cost}}.
\]

Each step has a purpose:

1. **Complementary slackness** preserves the original cost at the candidate.
2. **Global Lagrangian minimization** ensures that no point on the modified landscape has a lower cost than the candidate.
3. **Dual feasibility** ensures that the modified cost of every feasible point is no greater than its original cost.

Finally, **primal feasibility** ensures that the candidate itself belongs to the original feasible region.

Putting these together gives \(f(\hat x)\leq f(z)\) for every feasible \(z\). This proves global optimality.

The four KKT conditions are easier to remember when I understand how each one supports this argument. The middle inequality, however, needs special care: stationarity establishes it automatically only when the Lagrangian is convex (or when global minimality can be justified another way).

## Understanding the four KKT conditions

### Complementary slackness: preserve the candidate's cost

\[
\lambda_i^*g_i(\hat x)=0\quad\text{for all }i.
\]

The Lagrangian is allowed to change the cost of other points, but it must preserve the original cost at the candidate:

\[
\mathcal L(\hat x,\lambda^*)=f(\hat x).
\]

This explains why complementary slackness distinguishes active and inactive constraints.

- **Active constraint:** \(g_i(\hat x)=0\). The candidate lies on the boundary. The multiplier may be nonzero because the adjustment vanishes at the candidate.
- **Inactive constraint:** \(g_i(\hat x)<0\). The candidate lies strictly inside that constraint. The multiplier must be zero; otherwise, it would lower the candidate's cost.

An active constraint does not necessarily have a positive multiplier. The important point is that a strictly inactive constraint cannot have a nonzero multiplier.

### Stationarity: find the minimum of the modified landscape

\[
\nabla_x\mathcal L(\hat x,\lambda^*)=0.
\]

The goal is to make the candidate a global minimum of the Lagrangian:

\[
\mathcal L(\hat x,\lambda^*)\leq\mathcal L(x,\lambda^*)\quad\text{for all }x.
\]

Stationarity is the first-order necessary condition for an unconstrained differentiable minimum. When the Lagrangian is convex in \(x\), stationarity is also sufficient for global minimization.

There is also a geometric interpretation. For differentiable constraints, stationarity can be written as

\[
\nabla f(\hat x)+\sum_i\lambda_i^*\nabla g_i(\hat x)=0.
\]

The gradient of the objective is balanced by the gradients of the active constraints. The constraint gradients are normal to their local boundary surfaces, so the objective gradient is orthogonal to directions tangent to all active constraint surfaces.

Moving along those tangent directions therefore does not change the objective to first order. This does not mean that every feasible direction has zero directional derivative: moving into the feasible interior can increase the objective. At an optimum, there should be no feasible first-order descent direction.

![At a constrained minimum, the objective gradient and constraint gradient point in opposite directions, and both are orthogonal to the boundary tangent.](assets/stationarity-geometry.png)

*Example: \(f(x_1,x_2)=(x_1-2)^2+x_2^2\) with \(g(x)=x_1\leq0\). The contours show the original objective. Arrows indicate directions, not magnitudes. The gradient being balanced is the gradient of the original objective; the gradient of the Lagrangian itself is zero.*

### Dual feasibility: preserve the lower-bound guarantee

\[
\lambda_i^*\geq 0\quad\text{for all }i.
\]

For any feasible point \(z\), we know \(g_i(z)\leq 0\). With nonnegative multipliers,

\[
\mathcal L(z,\lambda^*)\leq f(z).
\]

This is why the sign of the multiplier matters. It ensures that the minimum of the entire modified landscape is a lower bound on the cost of every feasible point.

Without this sign restriction, the Lagrangian could raise the costs of feasible points. Even if a candidate were feasible, globally minimized the Lagrangian, and satisfied complementary slackness, it would no longer be guaranteed to minimize the original objective.

Dual feasibility is not about excluding saddle points; it is what makes the optimality argument transferable from the modified objective back to the original objective.

The sign convention depends on how inequalities are written. For \(g_i(x)\geq 0\) with the same additive Lagrangian convention, the corresponding multiplier must be nonpositive.

### Primal feasibility: select a valid candidate

\[
g_i(\hat x)\leq 0,\qquad h_j(\hat x)=0.
\]

The Lagrangian is minimized over both feasible and infeasible points. Even with the ideal multiplier, multiple points can tie for the lowest Lagrangian value.

Equal optimal values do not imply equal sets of optimizers. A Lagrangian minimizer must also satisfy primal feasibility and complementary slackness to certify it as an optimizer of the original problem.

## Why convexity matters

The central inequality is valid even for a nonconvex Lagrangian, provided that we establish **global** Lagrangian minimization.

The difficulty is that stationarity alone only identifies a stationary point. For a nonconvex function, that point might be a local minimum, maximum, or saddle point.

In principle, for a fixed multiplier, if the differentiable Lagrangian attains its minimum over an unconstrained domain, we could enumerate every stationary point and select the lowest value. We do not even need to classify the stationary points beforehand: a true global minimum cannot be a genuine saddle point.

In practice, finding all stationary points can be extremely difficult, and a global minimum might not be attained. Convexity avoids the need to enumerate different local minima: any stationary point is already a global minimizer. Convexity does not imply uniqueness; strict convexity gives at most one minimizer.

Consequently:

- For convex optimization, the four KKT conditions are sufficient for global optimality.
- For nonconvex optimization, they are generally only necessary for local optimality under appropriate constraint qualifications. Stationarity is not enough to establish the middle inequality.
- If global Lagrangian minimization is established independently and the other three conditions hold, the central inequality still proves global primal optimality, even without convexity.

We only need **one suitable multiplier and one valid candidate** to certify an optimum. But whether such a multiplier exists is a separate question from whether we can minimize the Lagrangian.

## The dual problem, strong duality, and Slater's condition

### The dual searches for the right amount of bending

For each dual-feasible multiplier, define the dual function as the lowest cost of the corresponding modified landscape:

\[
q(\lambda)=\inf_x\mathcal L(x,\lambda).
\]

The dual problem searches for the multiplier that makes this lower bound as high as possible:

\[
d^*=\sup_{\lambda\geq 0}q(\lambda).
\]

For any dual-feasible multiplier and every feasible point \(z\),

\[
q(\lambda)\leq\mathcal L(z,\lambda)\leq f(z).
\]

Therefore, \(d^*\leq p^*\). This is **weak duality**.

Returning to the quadratic example, the Lagrangian minimizer for a fixed multiplier is \(x(\lambda)=2-\lambda/2\), and substitution gives

\[
q(\lambda)=2\lambda-\frac{\lambda^2}{4}.
\]

![The dual function is a concave parabola reaching the primal optimal value of 4 at lambda equal to 4.](assets/dual-function.png)

*The dual maximizes the minimum of the bent landscape. Here the best lower bound touches the primal optimal value at a finite multiplier.*

### Strong duality: when the bending succeeds

Strong duality means

\[
d^*=p^*.
\]

When both the primal and dual optima are attained, strong duality guarantees an optimal pair satisfying primal feasibility, complementary slackness, dual feasibility, and global Lagrangian minimization. For differentiable Lagrangians, this also implies stationarity. Strong duality alone is equality of optimal values; it does not necessarily imply attainment.

Conversely, finding a pair that satisfies the central inequality and primal feasibility proves strong duality, even without convexity.

If there is a positive duality gap, no dual-feasible multiplier in this Lagrangian formulation can make the global Lagrangian minimum reach the primal optimal value. Geometrically, the available way of bending the landscape is not sufficient to establish the desired equivalence.

Nonconvex problems may have strong duality, but it is not guaranteed. This is a limitation of the global dual certificate, not a proof that KKT stationary candidates or primal optimizers do not exist. A different formulation or optimization method may be more effective.

### Slater's condition: guaranteeing strong duality in convex optimization

For a convex optimization problem, the Lagrangian is convex in \(x\) for every dual-feasible choice of multipliers when:

- The objective is convex.
- Inequality constraint functions are convex.
- Equality constraints are affine.

Slater's condition additionally requires a strictly feasible point \(\bar x\) in the relative interior of the problem's domain:

\[
g_i(\bar x)<0,\qquad A\bar x=b.
\]

In other words, there must be a point satisfying the equality constraints and lying strictly inside the inequality constraints. In the refined version of Slater's condition, affine inequalities need only be feasible, rather than strictly feasible.

Under Slater's condition, with a finite primal optimum, strong duality holds and the dual optimum is attained. If the primal optimum is also attained, KKT gives the desired optimality certificate in the differentiable convex case.

Slater's condition is sufficient, not necessary, for strong duality.

## Equality constraints as a special case

Consider a problem with only equality constraints:

\[
\min_x f(x)\quad\text{subject to}\quad h(x)=0.
\]

Its Lagrangian is

\[
\mathcal L(x,\nu)=f(x)+\nu^\top h(x).
\]

At every feasible point, the additional term is automatically zero, regardless of the multiplier's sign. Thus:

- Cost preservation is automatic at every feasible point; there is no complementary slackness equation to impose separately.
- Weak duality holds for any equality multiplier, so \(\nu\) is unrestricted in sign.

For convex differentiable objectives and affine equality constraints \(Ax=b\), the Lagrangian is convex, and only two KKT conditions remain:

\[
\nabla f(\hat x)+A^\top\nu^*=0,
\]

\[
A\hat x=b.
\]

Together they are sufficient for global optimality. Nonlinear equality constraints may make the Lagrangian nonconvex, in which case stationarity and feasibility alone no longer guarantee global optimality.

## Summary

The equation I want to remember is

\[
f(\hat x)=\mathcal L(\hat x,\lambda^*)
\leq\mathcal L(z,\lambda^*)\leq f(z)
\quad\text{for every feasible }z.
\]

- **Lagrange multipliers:** bend the landscape while preserving the optimal cost.
- **Complementary slackness:** preserves the cost at the candidate.
- **Stationarity:** finds candidates for minimizing the Lagrangian; convexity turns it into a global optimality condition.
- **Dual feasibility:** ensures the modified cost is a valid lower bound.
- **Primal feasibility:** ensures the candidate is valid for the original problem.
- **Strong duality with attainment:** ensures the ideal bending can be achieved.
- **Slater's condition:** gives a sufficient condition for strong duality in convex optimization.

The key distinction is between **verifying that a point is globally optimal** and **guaranteeing that a multiplier exists that allows us to verify it**. The central inequality answers the first question. Strong duality and Slater's condition address the second; convexity makes the middle step of the inequality straightforward.

## Related material

- [Solving optimization problems with KKT conditions: worked examples](kkt-worked-examples.md)
- [Convexity basics: sets, functions, and optimization](convexity-basics-sets-functions-and-optimization.md)
- [Linear programming duality](linear-programming-duality-linear-algebra.md)
- [Interior-point methods, barriers, and Newton steps](interior-point-method-barrier-and-newton.md)

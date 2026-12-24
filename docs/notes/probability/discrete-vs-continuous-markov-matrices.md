---
tags: [markov, matrix-exponential, linear-dynamics]
---

# Discrete and Continuous Markov Matrices

This note explains the relationship between **discrete-time Markov matrices** and **continuous-time Markov matrices**, focusing on column sums, eigenvalues, and steady-state behavior.

---

## 1. Discrete-Time Markov Matrices

A matrix $A \in \mathbb{R}^{n \times n}$ is a **discrete Markov matrix** if:

1. All entries are nonnegative:

    $$
    A_{ij} \ge 0
    $$

2. Each column sums to one:

    $$
    \sum_i A_{ij} = 1 \quad \text{for all } j
    $$

### Key Consequences

- The vector of all ones satisfies

    $$
    \mathbf{1}^T A = \mathbf{1}^T
    $$

- Therefore, $\lambda = 1$ is an eigenvalue of $A$
- No eigenvalue is larger in absolute value, because every column has absolute sum 1:

    $$
    |\lambda| \le 1
    $$

    Other eigenvalues can also have absolute value 1, and they can be negative or complex.

### Difference Equation
The discrete-time evolution is

$$
x_{k+1} = A x_k
$$

The steady-state mode corresponds to the term

$$
1^k
$$

which remains constant as $k \to \infty$.

---

## 2. Continuous-Time Markov Matrices

A matrix $B \in \mathbb{R}^{n \times n}$ is a **continuous Markov matrix** (or generator matrix) if:

1. Off-diagonal entries are nonnegative:

    $$
    B_{ij} \ge 0 \quad (i \ne j)
    $$

2. Each column sums to zero:

    $$
    \sum_i B_{ij} = 0 \quad \text{for all } j
    $$

### Key Consequences

- The vector of all ones satisfies

    $$
    \mathbf{1}^T B = 0
    $$

- Therefore, $\lambda = 0$ is an eigenvalue of $B$
- No eigenvalue has a larger real part:

    $$
    \operatorname{Re}(\lambda) \le 0
    $$

### Differential Equation
The continuous-time evolution is

$$
\frac{dx}{dt} = Bx
$$

The steady-state mode corresponds to

$$
e^{0t} = 1
$$

which remains constant for all time.

---

## 3. Relationship Between Discrete and Continuous Markov Matrices

If $A$ is a **discrete Markov matrix**, then

$$
B = A - I
$$

is a **continuous Markov matrix**. The off-diagonal entries do not change, and each column sum drops from one to zero.

The converse needs one more condition. If $B$ is a continuous Markov matrix, then $B + I$ is a discrete Markov matrix **if and only if** $B_{jj} \ge -1$ for every $j$. For example,

$$
B = \begin{pmatrix} -2 & 2 \\ 2 & -2 \end{pmatrix}
$$

is a continuous Markov matrix, but $B + I$ has $-1$ on its diagonal.

### Eigenvalues and steady states

- Subtracting the identity shifts all eigenvalues by $-1$:

    $$
    \lambda(B) = \lambda(A) - 1
    $$

- The steady states are the same, because $Ax = x$ exactly when $Bx = 0$.

### The two models evolve differently

One step of the discrete model multiplies by $A$. The continuous model over a time $t$ multiplies by $e^{Bt}$, which is itself a discrete Markov matrix for every $t \ge 0$. With $B = A - I$, the matrix $e^{B}$ is generally not equal to $A$. For example, take

$$
A = \begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}, \qquad x_0 = \begin{pmatrix} 1 \\ 0 \end{pmatrix}.
$$

The discrete model alternates between the two states forever. The continuous model settles to $(1/2, 1/2)^T$. Both have that same steady state.

---

## 4. Steady-State Interpretation

| System type | Steady-state eigenvalue | Steady-state coefficient |
|------------|--------------------|--------------------------|
| Difference equation | $\lambda = 1$ | $1^k$ |
| Differential equation | $\lambda = 0$ | $e^{0t}$ |

In both cases, the steady-state contribution is constant, reflecting conservation of total probability.

---

## 5. Conceptual Summary

- Discrete Markov matrices conserve probability **per time step**
- Continuous Markov matrices conserve probability **per unit time**
- For any discrete Markov matrix $A$, the matrix $B = A - I$ is a continuous one with the same steady states
- Steady states appear as constant modes:

    $$
    1^k \quad \leftrightarrow \quad e^{0t}
    $$

The two models share conservation of probability and their steady states, but they generally evolve differently over time.

## Related material

- [Perron–Frobenius Theorem: Dynamics and Diagonalizability](../linear-algebra/perron-frobenius-dynamics-and-diagonalizability.md)
- [Solutions of Linear Difference and Differential Equations](../control/solutions-of-linear-difference-and-differential-equations.md)

---
tags: [triangular-matrices, determinant]
---

# Properties of Triangular Matrices

## Definition
A **triangular matrix** is a square matrix in which all entries on one side of the main diagonal are zero.

- **Upper triangular**: all entries below the diagonal are zero  
- **Lower triangular**: all entries above the diagonal are zero  

---

## Invertibility
A triangular matrix **does not always have an inverse**.

**Key fact**
A triangular matrix is invertible **if and only if all diagonal entries are nonzero**.

- If any diagonal entry is zero, the matrix is singular.
- If all diagonal entries are nonzero, the inverse exists and is triangular of the same type (upper or lower).

---

## Determinant
For a triangular matrix $A \in \mathbb{R}^{n \times n}$,

$$
\det(A) = a_{11} a_{22} \cdots a_{nn}
$$

Consequences:

- The determinant is zero if and only if at least one diagonal entry is zero.
- Invertibility can be checked directly from the diagonal.

---

## Eigenvalues
The eigenvalues of a triangular matrix are **exactly its diagonal entries**, counted with algebraic multiplicity.

This holds even if the matrix is not diagonalizable.

---

## Solving Linear Systems
When all diagonal entries are nonzero, a triangular system has a unique solution that can be computed efficiently.

- Upper triangular systems are solved by **back substitution**
- Lower triangular systems are solved by **forward substitution**

This is why Gaussian elimination aims to transform matrices into triangular form.

---

## Rank
The rank of a triangular matrix is **at least the number of nonzero diagonal entries**.

To see why, keep only the rows and columns whose diagonal entries are nonzero. The result is a smaller triangular matrix with a nonzero determinant.

The rank can be higher, because entries off the diagonal also count. For example,

$$
\begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix}
$$

has no nonzero diagonal entries, but its rank is 1. The two numbers are equal when the matrix is diagonalizable, and in particular when it is diagonal.

---

## Product of Triangular Matrices

- The product of two upper triangular matrices is upper triangular.
- The product of two lower triangular matrices is lower triangular.
- In both cases, the diagonal entries of the product are the products of the diagonal entries.

---

## Powers of Triangular Matrices
If $A$ is triangular, then $A^k$ is also triangular for any positive integer $k$.

The diagonal entries satisfy

$$
\operatorname{diag}(A^k) = (a_{11}^k, a_{22}^k, \dots, a_{nn}^k)
$$

---

## Special Case: Diagonal Matrices
Diagonal matrices are a special case of triangular matrices.

- All off-diagonal entries are zero
- Invertibility, determinant, eigenvalues, and powers are especially simple

---

## Summary

- Triangular matrices are easy to analyze because many key properties depend only on the diagonal.
- A triangular matrix is invertible **if and only if** all diagonal entries are nonzero.
- The determinant, the eigenvalues, and the diagonal entries of powers can be read directly from the diagonal. The rank cannot.
- Triangular form is fundamental in numerical linear algebra and matrix factorizations.

## Related material

- [LU Decomposition with Pivoting](lu-decomposition-with-pivoting.md)
- [Schur Decomposition and Unitary Triangularization](schur-decomposition-unitary-triangularization.md)
- [Determinant: Linearity in Each Row](determinant-linearity-in-each-row.md)

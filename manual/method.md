# Method

SAF-GNO verifies the serviceability of a frame configuration modeled as a linear elastic space frame. The stiffness matrix
is \(\mathbf{K}=\mathbf{A}\mathbf{H}\mathbf{A}^{\top}\), where \(\mathbf{A}\) is the discrete equilibrium operator and
\(\mathbf{H}\) contains the member stiffness blocks, with the member compliance \(\mathbf{D}=\mathbf{H}^{-1}\). The load
matrix \(\mathbf{F}\) contains the physical load patterns followed by one virtual load for each monitored output.

## Assessments

All monitored responses follow from the reduced compliance matrix

\[
\mathbf{C}=\mathbf{F}^{\top}\mathbf{K}^{-1}\mathbf{F}.
\]

A serviceability scenario combines the physical load patterns, and a monitored output is a lateral translation or a drift
ratio. An assessment is a pair of a scenario and a serviceability limit. The assessment is within the limit when the
absolute value of every monitored response is at most the limit, and exceeds the limit otherwise.

## Certified enclosure

For any displacement field \(\mathbf{X}\) and any member force field \(\mathbf{Q}\) with \(\mathbf{A}\mathbf{Q}=\mathbf{F}\),
the Prager–Synge theorem bounds the reduced compliance matrix from below and above:

\[
\mathbf{L}(\mathbf{X})=\mathbf{F}^{\top}\mathbf{X}+\mathbf{X}^{\top}\mathbf{F}-\mathbf{X}^{\top}\mathbf{K}\mathbf{X}
\;\preceq\;\mathbf{C}\;\preceq\;
\mathbf{Q}^{\top}\mathbf{D}\,\mathbf{Q}=\mathbf{U}(\mathbf{Q}).
\]

The ordering holds independently of the accuracy, convergence, or training of the procedure producing the two fields. The
gap \(\mathbf{G}=\mathbf{U}-\mathbf{L}\) defines an interval for every monitored response, centered at the value
\(\mu_{sj}\) of the midpoint matrix with a half width \(\eta_{sj}\) for scenario \(s\) and output \(j\). The decision for
the limit \(\ell\) is given by:

\[
d_{s\ell}=
\begin{cases}
\text{within the limit}, & \max_j\bigl(|\mu_{sj}|+\eta_{sj}\bigr)\le\ell,\\
\text{exceeding the limit}, & \max_j\bigl(|\mu_{sj}|-\eta_{sj}\bigr)>\ell,\\
\text{uncertified}, & \text{otherwise}.
\end{cases}
\]

Since the exact response lies inside each interval, every certified decision agrees with the classification of the direct
solution of the same model. The intervals are enlarged by rigorous bounds on the equilibrium residual and the rounding
errors of the evaluation in double precision arithmetic.

## Certified refinement

The fields are improved by iterative solvers before the bounds are evaluated. On the primal side,
\(\mathbf{K}\mathbf{X}=\mathbf{F}\) is solved by deflated conjugate gradients preconditioned by one V-cycle of smoothed
aggregation algebraic multigrid. The deflation space contains the displacement space \(\mathbf{V}\) of the learned model
and the rigid body modes of every floor level. On the dual side, a statically admissible field consists of a particular
solution and a self-equilibrated field. A lift \(\mathbf{E}\) with \(\mathbf{A}\mathbf{E}=\mathbf{I}\) is defined on a
spanning tree of the frame graph, and the self-equilibrated fields are parametrized by a basis \(\mathbf{P}\) of short
cycles. The smoothed lift and the projector onto the null space of \(\mathbf{A}\) are given by:

\[
\mathcal{E}_{\nu}(\mathbf{F})=\mathcal{S}^{\nu}\bigl(\mathbf{E}\mathbf{F}\bigr),
\qquad
\Pi_{\nu}=\mathbf{I}-\mathcal{E}_{\nu}\mathbf{A},
\]

where \(\mathcal{S}\) is a smoothing sweep in the cycle space and \(\nu=3\). The dual field minimizes the complementary
energy over the particular solution, the dual space \(\mathbf{W}\), and the iterates of conjugate gradients in the cycle
space. The same refinement is applied to every method.

## Graph neural operator trunk

The frame graph has one vertex per node and one edge per member. The trunk of AGNO consists of three graph neural operator
blocks with an embedding width of 64, each followed by a global attention pooling block. A decoder maps the node embeddings
to \(r=48\) displacement modes, normalized to unit strain energy to form \(\mathbf{V}\).

## Learned self-stress space (Module 1)

A message passing head decodes \(r_{\mathrm{A}}=48\) raw force modes from the node embeddings of the trunk. The raw modes
are scaled by the member compliance, transformed to the coordinates of the force method, and projected onto the null space
of \(\mathbf{A}\):

\[
\mathbf{W}_{\mathrm{A}}=\mathcal{N}\bigl(\Pi_{\nu}\,\widehat{\mathbf{Q}}_{\phi}\bigr),
\qquad
\mathbf{W}=\bigl[\mathbf{W}_{\mathrm{A}},\,\mathbf{W}_{\mathrm{c}}\bigr],
\]

where \(\widehat{\mathbf{Q}}_{\phi}\) contains the scaled raw modes, \(\mathcal{N}\) normalizes each column to unit
complementary energy, and \(\mathbf{W}_{\mathrm{c}}\) contains the forces recovered from the displacement space. Every
column of \(\mathbf{W}_{\mathrm{A}}\) is self-equilibrated for any parameters \(\phi\) of the head.

## Learned equilibration operator (Module 2)

Module 2 replaces the first smoothing sweep of the lift with a learned correction of one wrench per cycle. The loop
operator \(\mathbf{B}\) maps a wrench per cycle to a closed loop of member forces with \(\mathbf{A}\mathbf{B}=\mathbf{0}\).
The learned lift is given by:

\[
\mathcal{E}_{\theta}(\mathbf{F})=\mathcal{S}^{\nu-1}\Bigl(\mathbf{E}\mathbf{F}+\mathbf{B}\,\boldsymbol{\beta}_{\theta}(\mathbf{F})\Bigr),
\qquad
\mathbf{A}\,\mathcal{E}_{\theta}(\mathbf{F})=\mathbf{F}\quad\text{for every }\theta.
\]

The correction \(\boldsymbol{\beta}_{\theta}\) is a linear graph operator with coefficients generated from the input
variables of the structure. Since the correction is linear in the load matrix, the operator applies to the physical loads,
the virtual loads, and the nodal forces of the recovery.

## Training

The trunk and the two modules are trained through the certified refinement with an objective computed from the decision
rule. In the first stage, the trunk is trained alone. In the second stage, the trunk and both modules are trained jointly
for 3,600 updates at budgets of 0, 1, and 2 iterations. The objective is a smooth approximation of the decision rule with
a deficit term weighted by 0.1. Both stages use the AdamW optimizer with an initial learning rate of \(10^{-3}\), cosine
decay to \(2\times10^{-5}\), a weight decay of \(10^{-4}\), and gradient norm clipping at 1.0.

## Certified verification tool

In a configuration loop, a proposed design of a building variant is checked against the drift limit under all scenarios
in each call. At the first level, the enclosure is evaluated with the Galerkin initial guesses of the learned spaces, the
floor modes, and the stored fields of the previous eight calls on the same layout. When the call remains uncertified, the
enclosure is evaluated with the primal iterates after 4 iterations at the second level and after 16 iterations at the
third level, with the dual iteration restarted at each level. A call still
uncertified after 16 iterations is escalated to a direct sparse solution. The learned spaces are generated at the first
call on a layout and reused in the later calls. For the configuration of buildings, the drift check includes second-order
effects through the amplification factor \(B_2\) of AISC 360-16, and the certified bounds are transferred to the amplified
drift ratios by interval arithmetic.

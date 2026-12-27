/** A story whose component is a function, as in React. It must be left out. */
const Button = (props: { label: string }) => props.label;

export default { title: 'React/Button', component: Button };

export const Primary = { args: { label: 'Go' } };

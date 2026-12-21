const mapState = (state) => ({ value: state.counter.value })
const mapDispatch = { increment }
export default connect(mapState, mapDispatch)(Counter)

struct MayorQue {
    int umbral;
    bool operator()(int x) const { return x > umbral; }
};

auto n = std::count_if(v.begin(), v.end(), MayorQue{60});
